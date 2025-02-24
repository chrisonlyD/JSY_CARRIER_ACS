<template>
    <div class="app-container">
      <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px" @submit.native.prevent>
        <el-form-item label="物料NO" prop="materialCode">
          <el-input
            v-model="queryParams.materialCode"
            placeholder="请输入物料NO"
            clearable
            @keyup.enter.native="handleQuery"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
      <el-table v-loading="loading" :data="historyList" @selection-change="handleSelectionChange">
        <el-table-column label="序号" align="center" type="index" width="50px"/>
        <el-table-column label="物料NO" align="center" prop="materialCode" >
          <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleAdd(scope.row)" style="font-style:italic;text-decoration:underline;">{{ scope.row.materialCode }}</a>
        </template>
        </el-table-column>
        <el-table-column label="物料名称" align="center" prop="materialName" />
        <el-table-column label="不合格数量" align="center" prop="stockNum" />
      </el-table>

      <pagination
        v-show="total>0"
        :total="total"
        :page.sync="queryParams.pageNum"
        :limit.sync="queryParams.pageSize"
        @pagination="getList"
      />

      <!-- 添加或修改不良品修复对话框 -->
       <!-- 添加或修改客户表对话框 -->
      <el-dialog :title="title" :visible.sync="open" width="800px" append-to-body align="center" center
       :close-on-click-modal="false" @close="cancel" @submit.native.prevent >

      <el-row>
        <el-col :span="24">
          <el-button  type="primary" icon="el-icon-plus" size="mini" @click="submitForm" >确定</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="open = false">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
        <el-form ref="form" :model="form" :rules="rules" label-width="80px">
          <el-row>
            <el-col :span="12">
          <el-form-item label="物料NO" prop="materialCode">
            <el-input v-model="form.materialCode" placeholder="请输入物料NO" disabled/>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="物料名称" prop="materialName">
            <el-input v-model="form.materialName"  disabled/>
          </el-form-item>
        </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
          <el-form-item label="不合格数量" prop="stockNum">
            <el-input v-model="form.stockNum"  disabled/>
          </el-form-item>
        </el-col>
          <el-col :span="12">
          <el-form-item label="处理方式" prop="processMode">
            <el-radio-group v-model="form.processMode" >
             <el-radio
               style="width: 100px;margin-left: 10px;"
               border
               v-for="dict in dict.type.tb_poor_treatment"
               :key="dict.value"
               :label="dict.value"
             >{{dict.label}}</el-radio>
           </el-radio-group>
          </el-form-item>
        </el-col>
        </el-row>
          <el-row>
            <el-col :span="12">
          <el-form-item label="处理数量" prop="number">
            <el-input v-model="form.number"  />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="原因" prop="remark">
            <el-input v-model="form.remark"  />
          </el-form-item>
        </el-col>
        </el-row>
        </el-form>

      </el-dialog>
    </div>
  </template>

  <script>
  import { listHistory, getHistory, delHistory, addHistory, updateHistory } from '@/api/system/logistics/warehousing/repair';
  import {releaseClash, verifyClash} from "../../../../../api/system/utils/utilsController";

  export default {
    name: "Repair",
    dicts: ['tb_poor_treatment'],
    data() {
      return {
        redisClashKey: 'logistics_warehouseing_repair',//用于验证单据被多个用户并发操作
        currBusiBillCode: '',//当前选择的业务单据号
        releaseBusiBillCode: '',//要释放的业务单据号
        clashedBusiBillCode: '',//检查到已冲突的单据号

        // 遮罩层
        loading: true,
        // 选中数组
        ids: [],
        // 非单个禁用
        single: true,
        // 非多个禁用
        multiple: true,
        // 显示搜索条件
        showSearch: true,
        // 总条数
        total: 0,
        // 不良品修复表格数据
        historyList: [],
        // 弹出层标题
        title: "",
        // 是否显示弹出层
        open: false,
        // 查询参数
        queryParams: {
          pageNum: 1,
          pageSize: 10,
          materialCode: null,
          number: null,
          arrivalCode: null,
          inspectionCode: null,
          status: null,
          companyId: null
        },
        // 表单参数
        form: {},
        // 表单校验
        rules: {
          number: [
          { required: true, message: "操作成功不能为空", trigger: "blur" }
          ],
          processMode: [
            { required: true, message: "处理方式不能为空", trigger: "blur" }
          ],
        }
      };
    },
    created() {
      this.getList();
    },
    destroyed() {
      this.releaseClash();
    },
    methods: {
      /** 查询不良品修复列表 */
      getList() {
        this.loading = true;
        listHistory(this.queryParams).then(response => {
          this.historyList = response.rows;
          this.total = response.total;
          this.loading = false;
        });
      },
      // 取消按钮
      cancel() {
        this.open = false;
        this.reset();
        this.releaseClash();
      },
      // 表单重置
      reset() {
        this.form = {
          id: null,
          materialCode: null,
          number: null,
          arrivalCode: null,
          inspectionCode: null,
          status: "0",
          createBy: null,
          createTime: null,
          updateBy: null,
          updateTime: null,
          remark: null,
          delFlag: null,
          versionFlag: null,
          companyId: null,
          materialName:null,
          stockNum:null
        };
        this.resetForm("form");
      },
      /** 搜索按钮操作 */
      handleQuery() {
        this.queryParams.pageNum = 1;
        this.getList();
      },
      /** 重置按钮操作 */
      resetQuery() {
        this.resetForm("queryForm");
        this.handleQuery();
      },
      // 多选框选中数据
      handleSelectionChange(selection) {
        this.ids = selection.map(item => item.id)
        this.single = selection.length!==1
        this.multiple = !selection.length
      },
      /** 新增按钮操作 */
      async handleAdd(row) {
        //释放上一个单据
        this.releaseClash(this.releaseBusiBillCode);
        let verifyFlag = await this.verifyClashMth(row.materialCode);
        //
        if(!verifyFlag){
          //清空表格数据
          this.form.saleList = []
          //禁止选择
          this.currBusiBillCode = null;
          return ;
        }

        this.reset();
        this.open = true;
        this.title = "不良品处理";
        this.form.materialCode=row.materialCode;
        this.form.materialName=row.materialName;
        this.form.stockNum=row.stockNum;
      },
      /** 修改按钮操作 */
      handleUpdate(row) {
        this.reset();
        const id = row.id || this.ids
        getHistory(id).then(response => {
          this.form = response.data;
          this.open = true;
          this.title = "不良品处理";
        });
      },
      /** 提交按钮 */
      submitForm() {
        this.$refs["form"].validate(valid => {
          if (valid) {
            this.$modal.confirm('是否确认处理', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
            }).then(() => {
              if (this.form.id != null) {
                updateHistory(this.form).then(response => {
                  this.$modal.msgSuccess("操作成功");
                  this.open = false;
                  this.getList();
                });
              } else {
                if(Number(this.form.number)>Number(this.form.stockNum)){
                  this.$modal.msgError("操作失败，处理数量大于不合格数量");
                   return;
                }
                addHistory(this.form).then(response => {
                  this.$modal.msgSuccess("操作成功");
                  this.open = false;
                  this.getList();
                });
              }
          }).catch(() => {
          });
        }
        });
      },
      /** 删除按钮操作 */
      handleDelete(row) {
        const ids = row.id || this.ids;
        this.$modal.confirm('是否确认删除不良品修复编号为"' + ids + '"的数据项？').then(function() {
          return delHistory(ids);
        }).then(() => {
          this.getList();
          this.$modal.msgSuccess("操作成功");
        }).catch(() => {});
      },
      /** 导出按钮操作 */
      handleExport() {
        this.download('ccgoy/history/export', {
          ...this.queryParams
        }, `history_${new Date().getTime()}.xlsx`)
      },






      /**
       * 释放冲突单据号
       * @param releaseBusiBillCode 要释放的单据号
       */
      releaseClash(releaseBusiBillCode) {
        //验证单据冲突
        let releaseCode = releaseBusiBillCode==null?this.currBusiBillCode:releaseBusiBillCode;
        if(releaseCode===null || releaseCode==='' || releaseCode===undefined || this.clashedBusiBillCode === releaseCode){
          return ;
        }
        let verifyClashParams = {
          redisClashKey: this.redisClashKey,
          busiBillCode: releaseCode
        }
        releaseClash(verifyClashParams).then(response => {
        })
      },
      /**
       * 验证冲突单据号
       * @param busiBillCode  要验证的单据号
       * @returns {Promise<boolean>}
       */
      async verifyClashMth(busiBillCode){
        let verifyFlag = false
        if(busiBillCode===null || busiBillCode==='' || busiBillCode===undefined){
          return verifyFlag;
        }
        //验证单据冲突
        this.currBusiBillCode = busiBillCode
        let verifyClashParams = {
          redisClashKey: this.redisClashKey,
          busiBillCode : busiBillCode
        }
        await verifyClash(verifyClashParams).then(response => {
          verifyFlag = true
          this.clashedBusiBillCode = '';
        }).catch(error => {
          verifyFlag = false
          this.clashedBusiBillCode = busiBillCode;
        });
        return verifyFlag
      }

    }
  };
  </script>
