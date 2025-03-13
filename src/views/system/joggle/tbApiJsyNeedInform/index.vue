<template>
  <div class="app-container">
    <!-- 搜索区域 -->
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="100px">
      <el-form-item label="订单号" prop="needOrderCode">
        <el-input
          v-model="queryParams.needOrderCode"
          placeholder="请输入订单号"
          clearable
          @keyup.enter.native="handleQuery"
          style="width: 200px"
        />
      </el-form-item>
      <el-form-item label="包材商名称" prop="customerName">
        <el-input
          v-model="queryParams.customerName"
          placeholder="请输入包材商名称"
          clearable
          @keyup.enter.native="handleQuery"
          style="width: 200px"
        />
      </el-form-item>
      <el-form-item label="包材名称" prop="packagingMaterialName">
        <el-input
          v-model="queryParams.packagingMaterialName"
          placeholder="请输入包材名称"
          clearable
          @keyup.enter.native="handleQuery"
          style="width: 200px"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 操作按钮区域 -->
    <el-row :gutter="10" class="mb8">
<!--      <el-col :span="1.5">-->
<!--        <el-button-->
<!--          type="primary"-->
<!--          plain-->
<!--          icon="el-icon-plus"-->
<!--          size="mini"-->
<!--          @click="handleAdd"-->
<!--        >新增</el-button>-->
<!--      </el-col>-->
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
        >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <!-- 表格区域 -->
    <el-table v-loading="loading" :data="needInformList">
      <el-table-column type="selection" width="55" />
      <el-table-column label="序号" align="center" type="index" width="50" />
      <el-table-column label="要货订单号" align="center" prop="needOrderCode" :show-overflow-tooltip="true" width="150">
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)" style="text-decoration:underline;">
            {{ scope.row.needOrderCode }}
          </a>
        </template>
      </el-table-column>
      <el-table-column label="包材商Code" align="center" prop="customerCode" width="120" :show-overflow-tooltip="true" />
      <el-table-column label="包材商名称" align="center" prop="customerName" width="150" :show-overflow-tooltip="true" />
      <el-table-column label="来源系统" align="center" prop="systemSource" width="120" :show-overflow-tooltip="true" />
      <el-table-column label="包材Code" align="center" prop="packagingMaterialCode" width="120" :show-overflow-tooltip="true" />
      <el-table-column label="包材名称" align="center" prop="packagingMaterialName" min-width="150" :show-overflow-tooltip="true" />
      <el-table-column label="要货数量" align="center" prop="packagingMaterialQty" width="100" />
      <el-table-column label="期望到达时间" align="center" prop="arrivalTime" width="160">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.arrivalTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="备注" align="center" prop="remark" width="150" :show-overflow-tooltip="true" />
    </el-table>

    <!-- 分页区域 -->
    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="60%" append-to-body :close-on-click-modal="false">
      <el-form ref="form" :model="form" :rules="rules" label-width="120px">

        <el-row>
          <el-col :span="12">
        <el-form-item label="要货订单号" prop="needOrderCode" v-if="form.needOrderCode">
          <el-input v-model="form.needOrderCode" disabled />
        </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="接收时间" prop="createTime" >
              <el-date-picker
                v-model="form.createTime"
                type="datetime"
                placeholder="选择日期时间"
                style="width: 100%"
                disabled
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="期望到达时间" prop="arrivalTime" >
              <el-date-picker
                v-model="form.arrivalTime"
                type="datetime"
                placeholder="选择日期时间"
                style="width: 100%"
                disabled
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
              <el-form-item label="要货数量" prop="packagingMaterialQty">
                <el-input-number v-model="form.packagingMaterialQty" :min="1" style="width: 100%" disabled/>
              </el-form-item>
          </el-col>
        </el-row>


        <el-row>
          <el-col :span="12">
        <el-form-item label="包材商code" prop="packagingMaterialCode">
          <el-select v-model="form.customerCode" placeholder="请选择包材商" style="width: 100%" disabled>
            <el-option
              v-for="item in materialOptions"
              :key="item.materialCode"
              :label="item.materialName"
              :value="item.materialCode"
            />
          </el-select>
        </el-form-item>
          </el-col>
          <el-col :span="12">
          <el-form-item label="包材商" prop="customerCode">
            <el-select v-model="form.customerName" placeholder="请选择包材商" style="width: 100%" disabled>
              <el-option
                v-for="item in customerOptions"
                :key="item.customerCode"
                :label="item.customerName"
                :value="item.customerName"
              />
            </el-select>
          </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="包材code" prop="packagingMaterialCode">
              <el-select v-model="form.packagingMaterialCode" placeholder="请选择包材" style="width: 100%" disabled>
                <el-option
                  v-for="item in materialOptions"
                  :key="item.packagingMaterialCode"
                  :label="item.packagingMaterialCode"
                  :value="item.packagingMaterialCode"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="包材" prop="customerCode">
              <el-select v-model="form.packagingMaterialName" placeholder="请选择包材" style="width: 100%" disabled>
                <el-option
                  v-for="item in customerOptions"
                  :key="item.packagingMaterialName"
                  :label="item.packagingMaterialName"
                  :value="item.packagingMaterialName"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>


        <el-row>
          <el-col :span="12">
            <el-form-item label="来源系统" prop="systemSource">
              <el-input v-model="form.systemSource" placeholder="请输入来源系统" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="无备注" disabled />
        </el-form-item>
          </el-col>
        </el-row>


      </el-form>

<!--      <div slot="footer" class="dialog-footer">-->
<!--        <el-button type="primary" @click="submitForm">确 定</el-button>-->
<!--        <el-button @click="cancel">取 消</el-button>-->
<!--      </div>-->
    </el-dialog>
  </div>
</template>

<script>
import { listNeedInform, getNeedInform, delNeedInform, addNeedInform, updateNeedInform } from "@/api/system/needInForm/needInform";

export default {
  name: "NeedInform",
  data() {
    return {
      // 遮罩层
      loading: false,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 要货通知表格数据
      needInformList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 日期范围
      dateRange: [],
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        customerName: undefined,
        packagingMaterialName: undefined,
        needOrderCode: undefined,
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        customerCode: [
          { required: true, message: "包材商不能为空", trigger: "blur" }
        ],
        packagingMaterialCode: [
          { required: true, message: "包材不能为空", trigger: "blur" }
        ],
        packagingMaterialQty: [
          { required: true, message: "要货数量不能为空", trigger: "blur" }
        ],
        arrivalTime: [
          { required: true, message: "期望到达时间不能为空", trigger: "blur" }
        ]
      },
      // 包材商选项
      customerOptions: [],
      // 包材选项
      materialOptions: []
    };
  },
  created() {
    this.getList();
    // 获取包材商和包材选项数据
    this.getOptions();
  },
  methods: {
    /** 查询要货通知列表 */
    getList() {
      this.loading = true;
      listNeedInform(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.needInformList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 获取选项数据
    getOptions() {
      // 这里需要调用相应的API获取包材商和包材的选项数据
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        id: undefined,
        needOrderCode: undefined,
        customerCode: undefined,
        customerName: undefined,
        packagingMaterialCode: undefined,
        packagingMaterialName: undefined,
        packagingMaterialQty: undefined,
        arrivalTime: undefined,
        systemSource: undefined,
        remark: undefined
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
      this.dateRange = [];
      this.resetForm("queryForm");
      this.handleQuery();
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "查看要货通知";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      const id = row.id;
      getNeedInform(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "查看要货通知";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != undefined) {
            updateNeedInform(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addNeedInform(this.form).then(response => {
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
      const ids = row.id || this.ids;
      this.$modal.confirm('是否确认删除要货通知编号为"' + row.needOrderCode + '"的数据项？').then(function() {
        return delNeedInform(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('system/jsy/needInform/export', {
        ...this.queryParams
      }, `要货通知_${new Date().getTime()}.xlsx`);
    }
  }
};
</script>
