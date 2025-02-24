<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px" @submit.native.prevent>
      <el-form-item label="车牌号" prop="licenseCode">
        <el-input v-model="queryParams.licenseCode" placeholder="请输入车牌号" clearable @keyup.enter.native="handleQuery" />
      </el-form-item>
      <!-- <el-form-item label="车品牌" prop="truckBrand">
        <el-input v-model="queryParams.truckBrand" placeholder="请输入车品牌" clearable @keyup.enter.native="handleQuery" />
      </el-form-item> -->
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-plus" size="mini" @click="handleAdd"
          v-hasPermi="['outbound:truck:add']">新增</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="truckList" @selection-change="handleSelectionChange" >
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="运输车牌号" align="center" prop="licenseCode">
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"
            style="font-style:italic;text-decoration:underline;">{{ scope.row.licenseCode }}</a>
        </template>
      </el-table-column>
      <!-- <el-table-column label="运输车品牌" align="center" prop="truckBrand" /> -->
      <el-table-column label="运输车长度" align="center" prop="truakLength" />
      <el-table-column label="运输车宽度" align="center" prop="truckWidth" />
      <el-table-column label="运输车高度" align="center" prop="truckHeight" />
      <el-table-column label="运输车尺寸" align="center" prop="truckSize" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"
            style="font-style:italic;text-decoration:underline;">{{ scope.row.truckSize }}</a>
        </template>
        </el-table-column>
      <el-table-column label="运输车描述" align="center" prop="truckDesc" />
      <!-- <el-table-column label="运输车状态" align="center" prop="online">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.truck" :value="scope.row.online" />
        </template>
      </el-table-column> -->
    </el-table>

    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize"
      @pagination="getList" />

    <!-- 添加或修改车辆管理对话框 -->
    <el-dialog center :title="title" :visible.sync="open" width="50%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancel" @submit.native.prevent>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row>
          <el-col :span="24">
            <el-button v-if="addFlag" type="primary" icon="el-icon-plus" size="mini" @click="submitForm">添加车辆信息</el-button>
            <el-button v-if="showFlag" type="primary" icon="el-icon-edit" size="mini" @click="submitForm">保存修改</el-button>
            <el-button v-if="showFlag" type="primary" icon="el-icon-delete" size="mini"
              @click="handleDelete()">删除</el-button>
            <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
            <el-divider style="margin: 0px;"></el-divider>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="运输车牌号" prop="licenseCode" label-width="120px">
              <el-input v-model="form.licenseCode" placeholder="请输入运输车牌号" style="width:220px" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="车辆尺寸" prop="truckSize" label-width="120px">
              <el-input v-model="form.truckSize" placeholder="请输入车辆尺寸" style="width:220px" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="运输车长度" prop="truakLength" label-width="120px">
              <el-input v-model="form.truakLength" placeholder="请输入运输车长度" style="width:220px"
              oninput="value=value.replace(/[^\d^\.]+/g,'').replace('.','$#$').replace(/\./g,'').replace('$#$','.')" required />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="运输车宽度" prop="truckWidth" label-width="120px">
              <el-input v-model="form.truckWidth" placeholder="请输入运输车宽度" style="width:220px"
              oninput="value=value.replace(/[^\d^\.]+/g,'').replace('.','$#$').replace(/\./g,'').replace('$#$','.')" required />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="运输车高度" prop="truckHeight" label-width="120px">
              <el-input v-model="form.truckHeight" placeholder="请输入运输车高度" style="width:220px"
              oninput="value=value.replace(/[^\d^\.]+/g,'').replace('.','$#$').replace(/\./g,'').replace('$#$','.')" required />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="运输车描述" prop="truckDesc" label-width="120px">
              <el-input v-model="form.truckDesc" placeholder="请输入运输车描述" style="width:220px" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import { listTruck, getTruck, delTruck, addTruck, updateTruck } from "@/api/system/logistics/outbound/truck";

export default {
  name: "Truck",
  dicts: ['truck'],
  data() {
    return {
      currentDataId: null,
      addFlag: false,
      showFlag: false,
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
      // 车辆管理表格数据
      truckList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        licenseCode: null,
        truckBrand: null,
        truakLength: null,
        truckWidth: null,
        truckHeight: null,
        truckSize: null,
        truckDesc: null,
        online: null,
        status: null,
        companyId: null
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        licenseCode: [
          { required: true, message: "车牌号不能为空", trigger: "blur" }
        ],
        truckSize: [
          { required: true, message: "尺寸不能为空", trigger: "blur"}
        ]

      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    /** 查询车辆管理列表 */
    getList() {
      this.loading = true;
      listTruck(this.queryParams).then(response => {
        this.truckList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        licenseCode: null,
        truckBrand: null,
        truakLength: null,
        truckWidth: null,
        truckHeight: null,
        truckSize: null,
        truckDesc: null,
        online: "1",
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
      this.addFlag = true;
      this.showFlag = false;
      this.reset();
      this.open = true;
      this.title = "添加车辆管理";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.addFlag = false;
      this.showFlag = true;
      this.reset();
      const id = row.id || this.ids
      this.currentDataId = id;
      getTruck(id).then(response => {
        this.form = response.data;
        this.form.online = response.data.online + '';
        this.open = true;
        this.title = "修改车辆管理";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateTruck(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addTruck(this.form).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            });
          }
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = [this.currentDataId]
      this.$modal.confirm('是否确认').then(function () {
        return delTruck(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
        this.cancel();
      }).catch(() => { });
    },
  }
};
</script>
