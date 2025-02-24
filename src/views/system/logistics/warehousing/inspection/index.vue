<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="质检NO" prop="inspectionCode">
        <el-input
        style="width: 150px"
          v-model="queryParams.inspectionCode"
          placeholder="请输入质检NO"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="到货单NO" prop="arrivalCode" label-width="80px">
        <el-input
          v-model="queryParams.arrivalCode"
          placeholder="请输入到货单NO"
          style="width: 150px"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="质检时间" prop="inspectTime" >
        <el-date-picker clearable
                       style="width: 150px"
                        v-model="queryParams.inspectTime"
                        type="date"
                        value-format="yyyy-MM-dd"
                        placeholder="请选择质检时间">
        </el-date-picker>
      </el-form-item>
      <el-form-item label="创建时间">
        <el-date-picker
          v-model="dateRange"
          style="width: 210px"
          value-format="yyyy-MM-dd"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        ></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"

        >新增</el-button>
      </el-col>
      <!-- <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
        >导出</el-button>
      </el-col> -->
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="inspectionList" @selection-change="handleSelectionChange">
      <!-- <el-table-column type="selection" width="55" align="center" /> -->
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="质检NO" align="center" prop="inspectionCode" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)" style="font-style:italic;text-decoration:underline;">{{ scope.row.inspectionCode }}</a>
        </template>
      </el-table-column>
      <el-table-column label="到货单NO" align="center" prop="arrivalCode" />
      <el-table-column label="送货单位" align="center" prop="tbCustomer.customerName" />
      <el-table-column label="质检总数" align="center" prop="inspectTotal" />
      <el-table-column label="合格品数" align="center" prop="okTotal" />
      <el-table-column label="不合格品数" align="center" prop="ngTotal" />

      <el-table-column label="质检员" align="center" prop="sysUser.nickName" />
      <el-table-column label="质检时间" align="center" prop="inspectTime" >
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.inspectTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="制单人" align="center" prop="createBy" />
      <el-table-column label="创建时间" align="center" prop="createTime" >
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!--------------------------------------------- 添加或修改到质检管理对话框 -------------------------------------------------------------------------->
    <el-dialog center :title="title" :visible.sync="open"  width="60%" append-to-body align="center" :close-on-click-modal ="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button v-if= "addFlag" type="primary" icon="el-icon-plus" size="mini" @click="submitForm" :loading ="disOrde">生成品质检验单</el-button>
<!--          <el-button v-if="updateFlag" type="primary" icon="el-icon-edit" size="mini" @click="submitForm">保存修改</el-button>-->
<!--          <el-button v-if="deleteFlag" type="primary" icon="el-icon-delete" size="mini"  @click="handleDelete()" >删除</el-button>-->
          <el-button  type="primary" icon="el-icon-printer" size="mini" key="1" disabled>打印</el-button>
          <el-button  type="primary" icon="el-icon-download" size="mini" key="2" disabled>数据导出</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="open = false">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row>
          <el-col :span="12">
            <el-form-item label="质检单NO" prop="inspectionCode" label-width="120px">
              <el-input v-model="form.inspectionCode" placeholder="请输入质检单NO" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="到货单NO" prop="arrivalCode" label-width="120px">
              <el-select v-model="form.arrivalCode"  @click.native="releaseBusiBillCode = form.arrivalCode" :disabled="dis" placeholder="请选择关联单NO" style="width: 100%" filterable @change="handleSelectionChangeRefTableCode" >
                <el-option
                  v-for="item in refTableRCodeList"
                  :label="item.arrivalCode"
                  :key="item.id"
                  :value="item.arrivalCode"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="送货单位" prop="customerCode" label-width="120px">
              <el-input v-model="form.customerCode" placeholder="送货单位" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="质检人员" prop="inspectUserid" label-width="120px">
              <el-select v-model="form.inspectUserid" :disabled="dis" placeholder="请选择质检人员" style="width: 100%"  >
                <el-option
                  v-for="item in inspectUseridList"
                  :label="item.nickName"
                  :key="item.id"
                  :value="item.userName"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="默认库位" prop="defaultStorageLocation" label-width="120px">
              <el-input v-model="form.defaultStorageLocation" placeholder="请输入默认库位" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="质检时间" prop="inspectTime" label-width="120px">
              <el-date-picker clearable
                              :disabled="dis"
                              style="width: 100%"
                              v-model="form.inspectTime"
                              type="date"
                              value-format="yyyy-MM-dd"
                              placeholder="请选择到达时间">
              </el-date-picker>
            </el-form-item>
            <el-col :span="12">

            </el-col>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="备注描述" prop="remark" label-width="120px" >
              <el-input v-model="form.remark" type="text" :disabled="dis" placeholder="请输入内容" style="width: 100%"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="制单人" prop="createBy" label-width="120px">
              <el-input v-model="form.createBy" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="24">
            <el-table border :data="form.saleList" :loading="loadingTable" :key="tableKey" height="300">
              <el-table-column type="selection" width="50" align="center" />
              <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" :show-overflow-tooltip="true"  width="150"/>
              <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" />
              <!--              <el-table-column label="单位" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" min-width="60px"/>-->
              <!--              <el-table-column label="库存" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" min-width="60px"/>-->
              <el-table-column label="检验数量" align="center" key="inspectionNum" prop="inspectionNum"  :show-overflow-tooltip="true" width="100" />
<!--              <el-table-column label="检验数量" align="center" key="inspectionNum" prop="inspectionNum"  :show-overflow-tooltip="true"min-width="40px" >-->
<!--                <template slot-scope="scope">-->
<!--                  <el-input   v-model="scope.row.inspectionNum" type="text" size="small"-->
<!--                              oninput="value=value.replace(/[^\d^\.]+/g, '').replace(/^0+(\d)/, '$1').replace(/^\./, '0.').match(/^\d*(\.?\d{0,2})/g)[0] || ''"  required  />-->
<!--                </template>-->
<!--              </el-table-column>-->
              <el-table-column label="合格数量" align="center" key="okNum" prop="okNum"  :show-overflow-tooltip="true" width="100"  >
                <template slot-scope="scope">
                  <el-input   v-model="scope.row.okNum" type="text" size="small" :disabled="dis" maxLength = '10'
                              oninput="value=value.replace(/[^\d^\.]+/g, '').replace(/^0+(\d)/, '$1').replace(/^\./, '0.').match(/^\d*(\.?\d{0,2})/g)[0] || ''" placeholder="请输入合格数量" required @change="changeOkNum" />
                </template>
              </el-table-column>
              <el-table-column label="不合格数量" align="center" key="ngNum" prop="ngNum"  :show-overflow-tooltip="true" width="100"  >
                <template slot-scope="scope">
                  <el-input   v-model="scope.row.ngNum" type="text" size="small"  :disabled="dis" maxLength = '10'
                              oninput="value=value.replace(/[^\d^\.]+/g, '').replace(/^0+(\d)/, '$1').replace(/^\./, '0.').match(/^\d*(\.?\d{0,2})/g)[0] || ''" placeholder="请输入不合格数量" required @change="changeNgNum"/>
                </template>
              </el-table-column>
              <el-table-column label="备注" align="center" key="remark" prop="remark"  :show-overflow-tooltip="true" width="120" >
                <template slot-scope="scope">
                  <el-input   v-model="scope.row.remark" type="text" size="small"  placeholder="备注说明" required  />
                </template>
              </el-table-column>
            </el-table>
          </el-col>
        </el-row>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import { listInspection,listInspection1, getInspection, delInspection, addInspection, updateInspection, getTbInspectionCodeAndCreate ,getArrivalList,getArrivalCodeList,getInspectionDetailList} from "@/api/system/logistics/warehousing/inspection";
import { getArrivalDetails, getOrderDetailList } from '@/api/system/logistics/warehousing/arrival'
import { listUser,getUserAndNickName } from '@/api/system/user'
import {getStatistics } from "@/api/system/webSocket";
import {releaseClash, verifyClash} from "../../../../../api/system/utils/utilsController";

export default {
  name: "Inspection",
  data() {
    return {
      redisClashKey: 'logistics_warehouseing_inspection',//用于验证单据被多个用户并发操作
      currBusiBillCode: '',//当前选择的业务单据号
      releaseBusiBillCode: '',//要释放的业务单据号
      clashedBusiBillCode: '',//检查到已冲突的单据号

      dis:false,
      currentDataId: null,
      addFlag: true,
      updateFlag: true,
      deleteFlag: true,
      //公司人员数组
      inspectUseridList: [],
      ///关联表list
      refTableRCodeList: [],
      // 遮罩层
      loading: true,
      loadingTable: true,
      disOrde:false,
      // 日期范围
      dateRange: [],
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
      //在主表中到货单CODE列表
      inInspectionCodeList:[],
      // 品质检验表格数据
      inspectionList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      //表格刷新key
      tableKey: 0,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        inspectionCode: null,
        arrivalCode: null,
        inspectTime:null,
        // 日期范围
        dateRange: [],
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        inspectionCode: [
          { required: true, message: "请输入质检号", trigger: "blur" }
        ],
        arrivalCode: [
          { required: true, message: "请选择到货单号", trigger: "blur" }
        ],
        inspectUserid: [
          { required: true, message: "请选择质检人员", trigger: "blur" }
        ],
        inspectTime: [
          { required: true, message: "请选择质检时间", trigger: "blur" }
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
    async handleSelectionChangeRefTableCode(val) {
      //释放上一个单据
      this.releaseClash(this.releaseBusiBillCode);
      let verifyFlag = await this.verifyClashMth(val);
      //
      if(!verifyFlag){
        //清空表格数据
        this.form.saleList = []
        //禁止选择
        this.currBusiBillCode = null;
        return ;
      }

      for (let i = 0; i < this.refTableRCodeList.length; i++) {
        if (this.refTableRCodeList[i].arrivalCode == val) {
          this.form.customerCode = this.refTableRCodeList[i].tbCustomer.customerCode + '(' + this.refTableRCodeList[i].tbCustomer.customerName + ')';
        }
        this.$forceUpdate();
      }
      getArrivalDetails(val).then(response => {
        this.form.saleList = response.data;
        this.form.saleList = this.form.saleList.map(item => ({
          inspectionNum: item.arrivalNum,
          materialCode: item.materialCode,
          materialName: item.materialName,
          materialSpecification: item.materialSpecification,
          ngNum: 0,
          okNum: Number(item.arrivalNum)<=0? 0:Number(item.arrivalNum),
          remark: null,
        }))
        this.loadingTable = false;
        this.tableKey = Math.random();
      });
    },
    /** 查询品质检验列表 */
    getList() {
      this.loading = true;
      listInspection(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.inspectionList = response.rows;
      listInspection1(this.addDateRange(this.queryParams, this.dateRange)).then(response1 => {
        for (let i = 0;i<response1.rows.length;i++){
          this.inInspectionCodeList.push(response1.rows[i].arrivalCode);
        }
        });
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
        inspectionCode: null,
        arrivalCode: null,
        customerCode: null,
        inspectTotal: null,
        okTotal: null,
        ngTotal: null,
        inspectUserid: null,
        inspectTime: null,
        defaultStorageLocation: '品质检验区',
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null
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
      this.dateRange = [];
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length !== 1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.dis = false;
      this.addFlag = true;
      this.updateFlag = false;
      this.deleteFlag = false;
      this.refTableRCodeList = [];
      this.reset();
      this.open = true;
      this.title = "添加品质检验";
      this.form.inspectionCode = '自动生成';
      // getTbInspectionCodeAndCreate().then(response => {
      //   this.form.inspectionCode = response.data.inspectionCode;
      //   this.form.createBy = response.data.createBy;
      //   //获取到货单详情
      // });
      //获取到货单CODE并去重
      // getArrivalList().then(response => {
      //   this.refTableRCodeList = response.rows;
      //   //去掉已经添加过的CODE
      //   for(var k = 0;k < this.inInspectionCodeList.length; k++) {
      //     for(var j = 0; j < this.refTableRCodeList.length; j++) {
      //       if(this.refTableRCodeList[j].arrivalCode === this.inInspectionCodeList[k]) {
      //         this.refTableRCodeList.splice(j,1);
      //         j--;
      //       }
      //     }
      //   }
      // });
      getArrivalCodeList().then(response =>{
        this.refTableRCodeList = response.rows
      });

      //获取用户表
      getUserAndNickName().then(response => {
        this.inspectUseridList = response.data;
      });
      this.loadingTable = false;
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      this.dis = true;
      this.addFlag = false;
      this.updateFlag = false;
      this.deleteFlag = true;
      this.open = true;
      this.loadingTable = true;
      let code = row.inspectionCode;
      const id = row.id || this.ids
      this.currentDataId = id;
      listUser().then(response => {
        this.inspectUseridList = response.rows;
        //删除第一条数据（公司总账号）
        this.inspectUseridList.splice(0, 1);
      });
      getInspection(id).then(response => {
        this.form = response.data;
        this.title = "查看品质检验";
        this.form.customerCode = response.data.tbCustomer.customerCode + '(' + response.data.tbCustomer.customerName + ')';
        this.form.defaultStorageLocation = "品质检验库";
        getInspectionDetailList(code).then(response => {
          this.form.saleList = response.data;
          this.loadingTable = false;
          this.$forceUpdate();
          this.open = true;
          this.title = "查看品质检验";
          this.loadingTable = false;
        })
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.disOrde = true;
      if (!this.validateTableDataTop()) {
        this.disOrde = false;
        return;
      }
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            let index = null;
            if (this.form.customerCode !=null) {
              for (var i = 0; i < this.form.customerCode.length; i++) {
                if (this.form.customerCode[i] == '(') {
                  index = i;
                }
              }
              this.form.customerCode = this.form.customerCode.slice(0, index)
            }
            updateInspection(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.disOrde = false;
              this.open = false;
              this.getList();
            }).catch(msgError =>{
              this.disOrde = false;
            });
          } else {
            let index = null;
            if (this.form.customerCode !=null) {
              for (var i = 0; i < this.form.customerCode.length; i++) {
                if (this.form.customerCode[i] == '(') {
                  index = i;
                }
              }
              this.form.customerCode = this.form.customerCode.slice(0, index)
            }
            addInspection(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.disOrde = false;
              this.open = false;
              this.getList();
              getStatistics().then(response => {
		        	});
            }).catch(msgError =>{
              this.disOrde = false;
            });
          }
        }else{
          this.disOrde = false;
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = [this.currentDataId];
      this.$modal.confirm('是否确认删除？').then(function() {
        return delInspection(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
        this.cancel();
      }).catch(() => {
      });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('ccgoy/inspection/export', {
        ...this.queryParams
      }, `inspection_${new Date().getTime()}.xlsx`)
    },
    //新增时数据校验
    validateTableDataTop() {
      if (this.form.saleList!=null) {
        for (let i = 0; i < this.form.saleList.length; i++) {
          var a =this.form.saleList[i].inspectionNum - 0;
          var b =(this.form.saleList[i].okNum - 0) + (this.form.saleList[i].ngNum - 0);
          if (this.form.saleList[i].okNum === null || this.form.saleList[i].okNum === '') {
            this.$modal.msgError("操作失败,请填写合格数量");
            return false;
          }
          if (this.form.saleList[i].ngNum === null || this.form.saleList[i].ngNum === '') {
            this.$modal.msgError("操作失败,请填写不合格数量");
            return false;
          }
          if (a != b) {
            this.$modal.msgError("操作失败,合格与不合格总数不等于检验数量");
            return false;
          }

        }
        return true;
      }else {
        this.$modal.msgError("操作失败,物料详情为空！");
        return false;
      }
    },
    changeOkNum(row){
      this.form.saleList.ngNum = this.form.saleList.inspectionNum - this.form.saleList.okNum;
      // this.form.saleList.okNum = this.form.saleList.inspectionNum - this.form.saleList.ngNum;
      this.$forceUpdate();
    },
    changeNgNum(row){
      this.form.saleList.okNum = this.form.saleList.inspectionNum - this.form.saleList.ngNum;
      // this.form.saleList.ngNum = this.form.saleList.inspectionNum - this.form.saleList.okNum;
      this.$forceUpdate();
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
